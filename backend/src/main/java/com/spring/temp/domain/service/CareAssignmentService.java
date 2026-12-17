package com.spring.temp.domain.service;

import com.spring.temp.domain.model.CareAssignment;
import com.spring.temp.domain.model.enums.AccessType;
import com.spring.temp.domain.model.enums.CareAssignmentSource;
import com.spring.temp.domain.model.enums.CareAssignmentStatus;
import com.spring.temp.domain.repository.CareAssignmentRepository;
import com.spring.temp.domain.repository.MedicalRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CareAssignmentService {

    private final CareAssignmentRepository careAssignmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public CareAssignment establishCareRelationship(
            Long doctorId, Long patientId, CareAssignmentSource source, Long sourceId, String notes) {
        if (doctorId == null || patientId == null) {
            log.warn("Cannot establish care relationship with null doctorId or patientId");
            return null;
        }

        // Kiểm tra xem đã có quan hệ ACTIVE từ nguồn này chưa
        if (sourceId != null) {
            Optional<CareAssignment> existing = careAssignmentRepository
                    .findBySourceAndSourceIdAndStatus(source, sourceId, CareAssignmentStatus.ACTIVE);
            if (existing.isPresent()) {
                CareAssignment ca = existing.get();
                if (ca.getDoctorId().equals(doctorId) && ca.getPatientId().equals(patientId)) {
                    return ca;
                }
                // Nếu nguồn này gán cho bác sĩ khác -> đóng của bác sĩ cũ
                ca.setStatus(CareAssignmentStatus.CLOSED);
                ca.setEndDate(LocalDateTime.now());
                ca.setNotes((ca.getNotes() != null ? ca.getNotes() + " | " : "") + "Tự động đóng: Chuyển sang bác sĩ khác ID=" + doctorId);
                careAssignmentRepository.save(ca);
            }
        }

        CareAssignment assignment = CareAssignment.builder()
                .doctorId(doctorId)
                .patientId(patientId)
                .source(source)
                .sourceId(sourceId)
                .status(CareAssignmentStatus.ACTIVE)
                .startDate(LocalDateTime.now())
                .notes(notes)
                .build();

        CareAssignment saved = careAssignmentRepository.save(assignment);
        log.info("Established ACTIVE care relationship: Doctor ID={} <-> Patient ID={}, Source={}({})",
                doctorId, patientId, source, sourceId);

        auditLogService.recordLog(doctorId, "ESTABLISH_CARE_RELATIONSHIP", "CARE_ASSIGNMENT", saved.getId(), null,
                "Thiết lập quan hệ điều trị ACTIVE với bệnh nhân ID=" + patientId + " (Nguồn: " + source + ")");

        return saved;
    }

    @Transactional
    public void closeCareRelationshipBySource(CareAssignmentSource source, Long sourceId, String reason) {
        if (source == null || sourceId == null) return;
        List<CareAssignment> assignments = careAssignmentRepository.findBySourceAndSourceId(source, sourceId);
        for (CareAssignment ca : assignments) {
            if (ca.getStatus() == CareAssignmentStatus.ACTIVE) {
                ca.setStatus(CareAssignmentStatus.CLOSED);
                ca.setEndDate(LocalDateTime.now());
                ca.setNotes((ca.getNotes() != null ? ca.getNotes() + " | " : "") + "Đóng quan hệ điều trị: " + reason);
                careAssignmentRepository.save(ca);
                log.info("Closed care relationship ID={} for Doctor ID={} and Patient ID={}, Reason: {}",
                        ca.getId(), ca.getDoctorId(), ca.getPatientId(), reason);

                auditLogService.recordLog(ca.getDoctorId(), "CLOSE_CARE_RELATIONSHIP", "CARE_ASSIGNMENT", ca.getId(), null,
                        "Đóng quan hệ điều trị với bệnh nhân ID=" + ca.getPatientId() + ". Lý do: " + reason);
            }
        }
    }

    @Transactional(readOnly = true)
    public boolean hasActiveCareRelationship(Long doctorId, Long patientId) {
        if (doctorId == null || patientId == null) return false;
        return careAssignmentRepository.existsByDoctorIdAndPatientIdAndStatus(
                doctorId, patientId, CareAssignmentStatus.ACTIVE);
    }

    @Transactional(readOnly = true)
    public boolean canAccessPatient(Long doctorId, Long patientId, AccessType accessType) {
        if (doctorId == null || patientId == null || accessType == null) return false;

        boolean hasActive = hasActiveCareRelationship(doctorId, patientId);

        // Các quyền ghi/tác động y tế BẮT BUỘC phải có quan hệ điều trị ACTIVE
        switch (accessType) {
            case CREATE_ENCOUNTER:
            case CREATE_PRESCRIPTION:
            case CREATE_DOCTOR_NOTE:
            case CREATE_INVESTIGATION:
                return hasActive;

            case READ_RECORD:
                if (hasActive) return true;
                // Nếu không còn ACTIVE, kiểm tra xem bác sĩ này từng lập hồ sơ bệnh án cho bệnh nhân này chưa
                return medicalRecordRepository.existsByDoctorIdAndPatientId(doctorId, patientId);

            case READ_PATIENT_PROFILE:
                if (hasActive) return true;
                // Bác sĩ cũ từng điều trị vẫn được xem hồ sơ tóm tắt ở dạng read-only
                return medicalRecordRepository.existsByDoctorIdAndPatientId(doctorId, patientId);

            default:
                return false;
        }
    }

    @Transactional(readOnly = true)
    public List<Long> getActivePatientIdsForDoctor(Long doctorId) {
        if (doctorId == null) return List.of();
        return careAssignmentRepository.findDistinctPatientIdsByDoctorIdAndStatus(
                doctorId, CareAssignmentStatus.ACTIVE);
    }
}

