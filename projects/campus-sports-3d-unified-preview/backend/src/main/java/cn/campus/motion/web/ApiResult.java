// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.web;

public record ApiResult<T>(int code, String message, T data) {
    public static <T> ApiResult<T> ok(T data) { return new ApiResult<>(200, "操作成功", data); }
    public static <T> ApiResult<T> created(T data) { return new ApiResult<>(201, "创建成功", data); }
    public static ApiResult<Void> error(int status, String message) { return new ApiResult<>(status, message, null); }
}
