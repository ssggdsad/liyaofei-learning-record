// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.auth;

import static cn.campus.motion.auth.UserDtos.*;
import cn.campus.motion.web.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api") @Tag(name="1. 用户与认证")
public class UserController {
    private final UserService service;
    public UserController(UserService service) { this.service=service; }
    @PostMapping("/auth/register") @ResponseStatus(HttpStatus.CREATED) @Operation(summary="注册普通学生账号")
    public ApiResult<UserView> register(@Valid @RequestBody UserRegistration form) { return ApiResult.created(service.register(form)); }
    @PostMapping("/auth/login") @Operation(summary="密码登录，签发 JWT")
    public ApiResult<LoginSession> login(@Valid @RequestBody LoginRequest form) { return ApiResult.ok(service.login(form)); }
    @GetMapping("/me") @Operation(summary="查看个人资料", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<UserView> me(@AuthenticationPrincipal Jwt jwt) { return ApiResult.ok(service.profile(id(jwt))); }
    @PutMapping("/me") @Operation(summary="修改个人资料与偏好", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<UserView> profile(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ProfileUpdate form) { return ApiResult.ok(service.editProfile(id(jwt),form)); }
    @PutMapping("/me/password") @Operation(summary="修改密码并作废旧令牌", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<Void> password(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody PasswordChange form) { service.changePassword(id(jwt),form); return ApiResult.ok(null); }
    @GetMapping("/admin/users") @Operation(summary="按关键词和状态查用户（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<List<UserView>> list(@RequestParam(required=false) @Size(max=48) String q,@RequestParam(required=false) Boolean enabled) { return ApiResult.ok(service.list(q,enabled)); }
    @PostMapping("/admin/users") @ResponseStatus(HttpStatus.CREATED) @Operation(summary="新增普通用户（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<UserView> add(@Valid @RequestBody UserRegistration form) { return ApiResult.created(service.register(form)); }
    @GetMapping("/admin/users/{id}") @Operation(summary="查询用户详情（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<UserView> detail(@PathVariable long id) { return ApiResult.ok(service.detail(id)); }
    @PutMapping("/admin/users/{id}") @Operation(summary="修改或停用用户（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<UserView> edit(@PathVariable long id,@Valid @RequestBody ManagedUserUpdate form) { return ApiResult.ok(service.edit(id,form)); }
    @DeleteMapping("/admin/users/{id}") @Operation(summary="移除用户并保留历史单据（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<Void> remove(@PathVariable long id) { service.remove(id); return ApiResult.ok(null); }
    public static long id(Jwt jwt) { return Long.parseLong(jwt.getSubject()); }
}
