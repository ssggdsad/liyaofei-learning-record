// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BindException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class ApiErrors {
    private static final Logger LOG = LoggerFactory.getLogger(ApiErrors.class);
    private ResponseEntity<ApiResult<Void>> fail(int status, String msg) {
        return ResponseEntity.status(status).body(ApiResult.error(status, msg));
    }
    @ExceptionHandler(ApiException.class) ResponseEntity<ApiResult<Void>> business(ApiException ex) {
        return fail(ex.status(), ex.getMessage());
    }
    @ExceptionHandler(BindException.class) ResponseEntity<ApiResult<Void>> body(BindException ex) {
        var field = ex.getBindingResult().getFieldError();
        return fail(400, field == null ? "参数不符合要求" : field.getField() + "：" + field.getDefaultMessage());
    }
    @ExceptionHandler({ConstraintViolationException.class, HandlerMethodValidationException.class,
        MethodArgumentTypeMismatchException.class, MissingServletRequestParameterException.class,
        MissingServletRequestPartException.class, HttpMessageNotReadableException.class})
    ResponseEntity<ApiResult<Void>> parameters() { return fail(400, "请求参数缺失或格式不正确"); }
    @ExceptionHandler(MaxUploadSizeExceededException.class) ResponseEntity<ApiResult<Void>> tooLarge() {
        return fail(413, "图片不能超过 4 MB");
    }
    @ExceptionHandler(DataIntegrityViolationException.class) ResponseEntity<ApiResult<Void>> constraint() {
        return fail(409, "数据重复或关联记录限制了本次操作");
    }
    @ExceptionHandler(NoResourceFoundException.class) ResponseEntity<ApiResult<Void>> missing() {
        return fail(404, "资源不存在");
    }
    @ExceptionHandler(org.springframework.web.HttpRequestMethodNotSupportedException.class) ResponseEntity<ApiResult<Void>> method() {
        return fail(405, "该接口不支持此请求方式");
    }
    @ExceptionHandler(org.springframework.web.HttpMediaTypeNotSupportedException.class) ResponseEntity<ApiResult<Void>> mediaType() {
        return fail(415, "请求内容类型不受支持");
    }
    @ExceptionHandler(Exception.class) ResponseEntity<ApiResult<Void>> internal(Exception ex, HttpServletRequest request) {
        LOG.error("request={} failed type={}", request.getAttribute("motion.req"), ex.getClass().getName());
        return fail(500, "服务遇到异常，请稍后再试");
    }
}
