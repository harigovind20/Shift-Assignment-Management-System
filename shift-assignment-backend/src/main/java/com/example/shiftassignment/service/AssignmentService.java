package com.example.shiftassignment.service;

import com.example.shiftassignment.dto.assignment.AssignShiftRequestDto;
import com.example.shiftassignment.dto.assignment.AssignmentResponseDto;
import com.example.shiftassignment.exception.BadRequestException;
import com.example.shiftassignment.exception.ConflictException;
import com.example.shiftassignment.exception.ResourceNotFoundException;
import com.example.shiftassignment.mapper.DtoMapper;
import com.example.shiftassignment.model.Shift;
import com.example.shiftassignment.model.StaffSchedule;
import com.example.shiftassignment.model.User;
import com.example.shiftassignment.model.enums.Role;
import com.example.shiftassignment.repository.ShiftRepository;
import com.example.shiftassignment.repository.StaffScheduleRepository;
import com.example.shiftassignment.repository.UserRepository;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;
import org.bson.Document;
import org.bson.types.ObjectId;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

@Service
public class AssignmentService {
    private final StaffScheduleRepository schedules;
    private final ShiftRepository shifts;
    private final UserRepository users;
    private final MongoTemplate mongo;

    public AssignmentService(StaffScheduleRepository schedules, ShiftRepository shifts,
                             UserRepository users, MongoTemplate mongo) {
        this.schedules = schedules;
        this.shifts = shifts;
        this.users = users;
        this.mongo = mongo;
    }

    /**
     * CRITICAL BUSINESS RULE: a staff member never gets overlapping shifts.
     * Two shifts overlap when existing.start < new.end AND existing.end > new.start
     * (back-to-back shifts such as 09:00-13:00 and 13:00-17:00 are allowed).
     */
    public AssignmentResponseDto assign(AssignShiftRequestDto dto, String managerId) {
        User staff = users.findById(dto.staffId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found"));
        if (staff.getRole() != Role.STAFF) {
            throw new BadRequestException("Shifts can only be assigned to STAFF users");
        }

        // 1. Reserve the shift first, so it cannot be edited or deleted while we assign it
        Shift shift = mongo.findAndModify(byId(dto.shiftId()), new Update().inc("assignmentCount", 1),
                FindAndModifyOptions.options().returnNew(true), Shift.class);
        if (shift == null) {
            throw new ResourceNotFoundException("Shift not found");
        }

        boolean assigned = false;
        try {
            ensureScheduleExists(staff.getId());

            // 2. One atomic update: push ONLY IF no existing assignment overlaps.
            //    Safe even when two requests arrive at the same moment.
            Query noOverlap = new Query(Criteria.where("_id").is(staff.getId())
                    .and("assignments").not().elemMatch(Criteria.where("startTime").lt(shift.getEndTime())
                            .and("endTime").gt(shift.getStartTime())));
            StaffSchedule.Assignment assignment = new StaffSchedule.Assignment(new ObjectId().toHexString(),
                    shift.getId(), shift.getStartTime(), shift.getEndTime(), managerId, Instant.now());
            assigned = mongo.updateFirst(noOverlap, new Update().push("assignments", assignment),
                    StaffSchedule.class).getModifiedCount() == 1;
            if (!assigned) {
                throw new ConflictException(staff.getName() + " already has a shift that overlaps this time");
            }
            return DtoMapper.assignment(assignment, staff.getId(), staff.getName(), shift.getTitle());
        } finally {
            if (!assigned) {
                release(shift.getId());
            }
        }
    }

    public void unassign(String assignmentId) {
        StaffSchedule schedule = schedules.findByAssignmentId(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found"));
        String shiftId = schedule.getAssignments().stream()
                .filter(a -> a.getAssignmentId().equals(assignmentId))
                .findFirst().orElseThrow().getShiftId();
        long changed = mongo.updateFirst(byId(schedule.getStaffId()),
                new Update().pull("assignments", new Document("assignmentId", assignmentId)),
                StaffSchedule.class).getModifiedCount();
        if (changed == 0) {
            throw new ResourceNotFoundException("Assignment not found");
        }
        release(shiftId);
    }

    public List<AssignmentResponseDto> findAll(String staffId) {
        return toDtos(staffId == null || staffId.isBlank()
                ? schedules.findAll()
                : schedules.findById(staffId).stream().toList());
    }

    public List<AssignmentResponseDto> findForStaff(String staffId) {
        return toDtos(schedules.findById(staffId).stream().toList());
    }

    private void ensureScheduleExists(String staffId) {
        if (schedules.existsById(staffId)) {
            return;
        }
        try {
            StaffSchedule schedule = new StaffSchedule();
            schedule.setStaffId(staffId);
            schedules.insert(schedule);
        } catch (DuplicateKeyException ignored) {
            // Another request created it first
        }
    }

    private void release(String shiftId) {
        mongo.updateFirst(byId(shiftId), new Update().inc("assignmentCount", -1), Shift.class);
    }

    private Query byId(String id) {
        return new Query(Criteria.where("_id").is(id));
    }

    private List<AssignmentResponseDto> toDtos(List<StaffSchedule> found) {
        Map<String, User> staffById = index(users.findAllById(
                found.stream().map(StaffSchedule::getStaffId).toList()), User::getId);
        Map<String, Shift> shiftById = index(shifts.findAllById(found.stream()
                .flatMap(s -> s.getAssignments().stream())
                .map(StaffSchedule.Assignment::getShiftId).distinct().toList()), Shift::getId);
        return found.stream()
                .flatMap(s -> s.getAssignments().stream().map(a -> DtoMapper.assignment(a, s.getStaffId(),
                        staffById.containsKey(s.getStaffId()) ? staffById.get(s.getStaffId()).getName() : null,
                        shiftById.containsKey(a.getShiftId()) ? shiftById.get(a.getShiftId()).getTitle() : null)))
                .sorted(Comparator.comparing(AssignmentResponseDto::startTime))
                .toList();
    }

    private <T> Map<String, T> index(Iterable<T> items, Function<T, String> id) {
        return StreamSupport.stream(items.spliterator(), false)
                .collect(Collectors.toMap(id, Function.identity()));
    }
}
