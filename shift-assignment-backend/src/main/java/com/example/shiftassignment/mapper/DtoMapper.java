package com.example.shiftassignment.mapper;

import com.example.shiftassignment.dto.assignment.AssignmentResponseDto;
import com.example.shiftassignment.dto.shift.ShiftResponseDto;
import com.example.shiftassignment.dto.user.UserResponseDto;
import com.example.shiftassignment.model.Shift;
import com.example.shiftassignment.model.StaffSchedule;
import com.example.shiftassignment.model.User;

public final class DtoMapper {
    private DtoMapper() {
    }

    public static UserResponseDto user(User u) {
        return new UserResponseDto(u.getId(), u.getName(), u.getEmail(), u.getRole());
    }

    public static ShiftResponseDto shift(Shift s) {
        return new ShiftResponseDto(s.getId(), s.getTitle(), s.getStartTime(), s.getEndTime(), s.getAssignmentCount());
    }

    public static AssignmentResponseDto assignment(StaffSchedule.Assignment a, String staffId,
                                                   String staffName, String shiftTitle) {
        return new AssignmentResponseDto(a.getAssignmentId(), a.getShiftId(), shiftTitle, staffId, staffName,
                a.getStartTime(), a.getEndTime(), a.getAssignedAt());
    }
}
