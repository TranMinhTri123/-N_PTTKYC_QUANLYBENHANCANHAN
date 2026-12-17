package com.spring.temp.handler;

import lombok.Getter;
import org.springframework.http.HttpStatus;

import static org.springframework.http.HttpStatus.*;

@Getter
public enum ErrorCodes {
    NO_CODE(0, NOT_IMPLEMENTED, "Lỗi không xác định"),
    INCORRECT_CURRENT_PASSWORD(300, BAD_REQUEST, "Mật khẩu hiện tại không chính xác"),
    NEW_PASSWORD_DOES_NOT_MATCH(301, BAD_REQUEST, "Mật khẩu xác nhận không khớp"),
    ACCOUNT_LOCKED(302, FORBIDDEN, "Tài khoản đã bị tạm khóa"),
    ACCOUNT_DISABLED(303, FORBIDDEN, "Tài khoản chưa được kích hoạt hoặc đã bị vô hiệu hóa"),
    BAD_CREDENTIALS(304, FORBIDDEN, "Email hoặc mật khẩu không chính xác!"),
    ;

    private final int code;
    private final String description;
    private final HttpStatus httpStatus;

    ErrorCodes(int code, HttpStatus httpStatus, String description) {
        this.code = code;
        this.description = description;
        this.httpStatus = httpStatus;
    }
}
