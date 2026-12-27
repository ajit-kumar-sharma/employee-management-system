package com.employeemanagement.repository;

import com.employeemanagement.entity.LeaveRequest;
import com.employeemanagement.entity.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    List<LeaveRequest> findByEmployeeIdOrderByAppliedAtDesc(Long employeeId);

    List<LeaveRequest> findAllByOrderByAppliedAtDesc();

    List<LeaveRequest> findByEmployeeDepartmentIgnoreCaseOrderByAppliedAtDesc(
        String department
    );

    @Query("""
        SELECT COUNT(l) > 0 FROM LeaveRequest l
        WHERE l.employee.id = :employeeId
        AND l.status IN :statuses
        AND l.startDate <= :endDate
        AND l.endDate >= :startDate
    """)
    boolean hasOverlappingLeave(
        @Param("employeeId") Long employeeId,
        @Param("startDate") java.time.LocalDate startDate,
        @Param("endDate") java.time.LocalDate endDate,
        @Param("statuses") List<LeaveStatus> statuses
    );
}
