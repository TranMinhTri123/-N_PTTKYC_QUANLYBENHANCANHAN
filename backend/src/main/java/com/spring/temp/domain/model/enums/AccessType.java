package com.spring.temp.domain.model.enums;

public enum AccessType {
    READ_PATIENT_PROFILE,   // Xem hồ sơ tóm tắt bệnh nhân
    READ_RECORD,            // Xem bệnh án
    CREATE_ENCOUNTER,       // Tạo bệnh án / đợt khám mới
    CREATE_PRESCRIPTION,    // Kê đơn thuốc mới
    CREATE_DOCTOR_NOTE,     // Ghi nhận xét chuyên môn
    CREATE_INVESTIGATION    // Chỉ định xét nghiệm / CĐHA
}

