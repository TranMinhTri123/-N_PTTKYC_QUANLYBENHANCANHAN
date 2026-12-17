package com.spring.temp.domain.repository;

import com.spring.temp.domain.model.MedicalRecord;
import com.spring.temp.domain.model.enums.RecordType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {

    Page<MedicalRecord> findByProfileIdAndDeletedFalse(Long profileId, Pageable pageable);

    Optional<MedicalRecord> findByIdAndDeletedFalse(Long id);

    Page<MedicalRecord> findByProfileIdAndRecordTypeAndDeletedFalse(Long profileId, RecordType recordType, Pageable pageable);

    long countByProfileIdAndDeletedFalse(Long profileId);

    Page<MedicalRecord> findByDeletedFalse(Pageable pageable);

    Page<MedicalRecord> findByRecordTypeAndDeletedFalse(RecordType recordType, Pageable pageable);

    Page<MedicalRecord> findByProfileIdInAndDeletedFalse(java.util.List<Long> profileIds, Pageable pageable);

    Page<MedicalRecord> findByProfileIdInAndRecordTypeAndDeletedFalse(java.util.List<Long> profileIds, RecordType recordType, Pageable pageable);

    Page<MedicalRecord> findByPatientIdAndStatusAndIsLatestTrueAndDeletedFalse(Long patientId, com.spring.temp.domain.model.enums.EncounterStatus status, Pageable pageable);

    Page<MedicalRecord> findByPatientIdAndDeletedFalse(Long patientId, Pageable pageable);

    Page<MedicalRecord> findByDoctorIdAndDeletedFalse(Long doctorId, Pageable pageable);

    java.util.List<MedicalRecord> findByDoctorIdAndDeletedFalse(Long doctorId);

    Page<MedicalRecord> findByDoctorIdAndStatusAndDeletedFalse(Long doctorId, com.spring.temp.domain.model.enums.EncounterStatus status, Pageable pageable);

    Page<MedicalRecord> findByStatusAndDeletedFalse(com.spring.temp.domain.model.enums.EncounterStatus status, Pageable pageable);

    Page<MedicalRecord> findByProfileIdInAndStatusAndIsLatestTrueAndDeletedFalse(java.util.List<Long> profileIds, com.spring.temp.domain.model.enums.EncounterStatus status, Pageable pageable);

    Page<MedicalRecord> findByProfileIdInAndRecordTypeAndStatusAndIsLatestTrueAndDeletedFalse(java.util.List<Long> profileIds, RecordType recordType, com.spring.temp.domain.model.enums.EncounterStatus status, Pageable pageable);

    Page<MedicalRecord> findByProfileIdAndStatusAndIsLatestTrueAndDeletedFalse(Long profileId, com.spring.temp.domain.model.enums.EncounterStatus status, Pageable pageable);

    Page<MedicalRecord> findByProfileIdAndRecordTypeAndStatusAndIsLatestTrueAndDeletedFalse(Long profileId, RecordType recordType, com.spring.temp.domain.model.enums.EncounterStatus status, Pageable pageable);

    Optional<MedicalRecord> findByIdAndStatusAndIsLatestTrueAndDeletedFalse(Long id, com.spring.temp.domain.model.enums.EncounterStatus status);

    boolean existsByDoctorIdAndPatientId(Long doctorId, Long patientId);
}
