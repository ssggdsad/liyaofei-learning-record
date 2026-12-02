// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.activity;

import static cn.campus.motion.activity.ActivityDtos.*;
import static cn.campus.motion.auth.UserController.id;
import cn.campus.motion.web.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api") @Tag(name="4. 活动与收藏（扩展）")
public class ActivityController {
    private final ActivityService service;
    public ActivityController(ActivityService service) { this.service=service; }
    @GetMapping("/activities") @Operation(summary="浏览课程样例活动及报名统计")
    public ApiResult<List<ActivityView>> list() { return ApiResult.ok(service.list()); }
    @GetMapping("/activities/{activity}") @Operation(summary="查看活动详情")
    public ApiResult<ActivityView> detail(@PathVariable String activity) { return ApiResult.ok(service.detail(activity)); }
    @GetMapping("/me/activities") @Operation(summary="查看我的报名和收藏",security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<ActivityState> own(@AuthenticationPrincipal Jwt jwt) { return ApiResult.ok(service.state(id(jwt))); }
    @PutMapping("/activities/{activity}/favorite") @Operation(summary="设置活动收藏",security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<ActivityState> favorite(@PathVariable String activity,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ActivityChoice form) {
        return ApiResult.ok(service.change(id(jwt),activity,form.enabled(),true));
    }
    @PutMapping("/activities/{activity}/signup") @Operation(summary="报名或取消报名",security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<ActivityState> join(@PathVariable String activity,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ActivityChoice form) {
        return ApiResult.ok(service.change(id(jwt),activity,form.enabled(),false));
    }
    @PutMapping("/admin/activities/{activity}") @Operation(summary="编辑课程样例活动（管理员）",security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<ActivityView> edit(@PathVariable String activity,@Valid @RequestBody ActivityUpdate form) { return ApiResult.ok(service.edit(activity,form)); }
}
