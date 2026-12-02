// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.web;

public class ApiException extends RuntimeException {
    private final int status;
    public ApiException(int status, String message) { super(message); this.status = status; }
    public int status() { return status; }
    public static ApiException bad(String message) { return new ApiException(400, message); }
    public static ApiException denied(String message) { return new ApiException(403, message); }
    public static ApiException notFound(String message) { return new ApiException(404, message); }
    public static ApiException conflict(String message) { return new ApiException(409, message); }
}
