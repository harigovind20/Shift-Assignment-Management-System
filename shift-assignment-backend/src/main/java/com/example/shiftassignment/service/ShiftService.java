package com.example.shiftassignment.service;

import com.example.shiftassignment.dto.shift.ShiftRequestDto;
import com.example.shiftassignment.dto.shift.ShiftResponseDto;
import com.example.shiftassignment.exception.BadRequestException;
import com.example.shiftassignment.exception.ConflictException;
import com.example.shiftassignment.exception.ResourceNotFoundException;
import com.example.shiftassignment.mapper.DtoMapper;
import com.example.shiftassignment.model.Shift;
import com.example.shiftassignment.repository.ShiftRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

@Service
public class ShiftService {
    private final ShiftRepository shifts;
    private final MongoTemplate mongo;

    public ShiftService(ShiftRepository shifts, MongoTemplate mongo) {
        this.shifts = shifts;
        this.mongo = mongo;
    }

    public ShiftResponseDto create(ShiftRequestDto dto, String managerId) {
        checkTimes(dto);
        Instant now = Instant.now();
        Shift shift = new Shift();
        shift.setTitle(dto.title().trim());
        shift.setStartTime(dto.startTime());
        shift.setEndTime(dto.endTime());
        shift.setCreatedBy(managerId);
        shift.setCreatedAt(now);
        shift.setUpdatedAt(now);
        return DtoMapper.shift(shifts.save(shift));
    }

    public List<ShiftResponseDto> findAll() {
        return shifts.findAll(Sort.by("startTime")).stream().map(DtoMapper::shift).toList();
    }

    public ShiftResponseDto findById(String id) {
        return DtoMapper.shift(get(id));
    }

    /** Atomic: succeeds only while nobody is assigned to the shift. */
    public ShiftResponseDto update(String id, ShiftRequestDto dto) {
        checkTimes(dto);
        Update update = new Update()
                .set("title", dto.title().trim())
                .set("startTime", dto.startTime())
                .set("endTime", dto.endTime())
                .set("updatedAt", Instant.now());
        Shift updated = mongo.findAndModify(unassigned(id), update,
                FindAndModifyOptions.options().returnNew(true), Shift.class);
        if (updated == null) {
            throw blocked(id);
        }
        return DtoMapper.shift(updated);
    }

    public void delete(String id) {
        if (mongo.remove(unassigned(id), Shift.class).getDeletedCount() == 0) {
            throw blocked(id);
        }
    }

    private Shift get(String id) {
        return shifts.findById(id).orElseThrow(() -> new ResourceNotFoundException("Shift not found"));
    }

    private Query unassigned(String id) {
        return new Query(Criteria.where("_id").is(id).and("assignmentCount").is(0));
    }

    private RuntimeException blocked(String id) {
        get(id); // 404 if the shift does not exist
        return new ConflictException("Shift is assigned to staff; remove its assignments first");
    }

    private void checkTimes(ShiftRequestDto dto) {
        if (!dto.endTime().isAfter(dto.startTime())) {
            throw new BadRequestException("endTime must be after startTime");
        }
    }
}
