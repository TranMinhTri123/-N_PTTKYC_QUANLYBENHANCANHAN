package com.spring.temp.domain.repository;

import com.spring.temp.domain.model.CareAssignment;
import com.spring.temp.domain.model.enums.CareAssignmentSource;
import com.spring.temp.domain.model.enums.CareAssignmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CareAssignmentRepository extends JpaRepository<CareAssignment, Long> {

    boolean existsByDoctorIdAndPatientIdAndStatus(Long doctorId, Long patientId, CareAssignmentStatus status);

    List<CareAssignment> findByDoctorIdAndStatus(Long doctorId, CareAssignmentStatus status);

    List<CareAssignment> findByDoctorIdAndPatientIdAndStatus(Long doctorId, Long patientId, CareAssignmentStatus status);

    Optional<CareAssignment> findBySourceAndSourceIdAndStatus(CareAssignmentSource source, Long sourceId, CareAssignmentStatus status);

    List<CareAssignment> findBySourceAndSourceId(CareAssignmentSource source, Long sourceId);

    @Query("SELECT DISTINCT c.patientId FROM CareAssignment c WHERE c.doctorId = :doctorId AND c.status = :status")
    List<Long> findDistinctPatientIdsByDoctorIdAndStatus(@Param("doctorId") Long doctorId, @Param("status") CareAssignmentStatus status);
}

