// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.web;

import cn.campus.motion.activity.ActivityDtos.ActivityView;
import cn.campus.motion.activity.ActivityDtos.LiyaofeiActivityCreate;
import cn.campus.motion.activity.ActivityService;
import cn.campus.motion.auth.UserDtos.UserView;
import cn.campus.motion.auth.UserService;
import cn.campus.motion.venue.VenueDtos.VenueView;
import cn.campus.motion.venue.VenueService;
import cn.campus.motion.web.LiyaofeiOverviewMapper.LiyaofeiOverview;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import static cn.campus.motion.venue.VenueDtos.*;
import static cn.campus.motion.web.LiyaofeiPage.*;

@RestController
@RequestMapping("/api/admin")
@Tag(name="5. 三级项目管理与统计")
@SecurityRequirement(name="bearerAuth")
public class LiyaofeiManageController {
    private final VenueService liyaofeiVenues;
    private final ActivityService liyaofeiActivities;
    private final UserService liyaofeiUsers;
    private final LiyaofeiOverviewMapper liyaofeiStats;

    public LiyaofeiManageController(VenueService liyaofeiVenues, ActivityService liyaofeiActivities,
                                   UserService liyaofeiUsers, LiyaofeiOverviewMapper liyaofeiStats) {
        this.liyaofeiVenues=liyaofeiVenues;this.liyaofeiActivities=liyaofeiActivities;
        this.liyaofeiUsers=liyaofeiUsers;this.liyaofeiStats=liyaofeiStats;
    }
    @GetMapping("/venues/page") @Operation(summary="搜索场馆并分页（管理员）")
    public ApiResult<LiyaofeiPage<VenueView>> liyaofeiVenuePage(
            @RequestParam(name="q",required=false) @Size(max=64) String liyaofeiQ,
            @RequestParam(name="category",required=false) @Pattern(regexp=CATEGORY) String liyaofeiCategory,
            @RequestParam(name="open",required=false) Boolean liyaofeiOpen,
            @RequestParam(name="page",defaultValue="1") @Min(1) @Max(LIYAOFEI_MAX_PAGE) int liyaofeiPage,
            @RequestParam(name="size",defaultValue="6") @Min(1) @Max(LIYAOFEI_MAX_SIZE) int liyaofeiSize) {
        return ApiResult.ok(liyaofeiVenues.liyaofeiPage(liyaofeiQ,liyaofeiCategory,liyaofeiOpen,liyaofeiPage,liyaofeiSize));
    }
    @GetMapping("/users/page") @Operation(summary="搜索用户并分页（管理员）")
    public ApiResult<LiyaofeiPage<UserView>> liyaofeiUserPage(
            @RequestParam(name="q",required=false) @Size(max=48) String liyaofeiQ,
            @RequestParam(name="enabled",required=false) Boolean liyaofeiEnabled,
            @RequestParam(name="page",defaultValue="1") @Min(1) @Max(LIYAOFEI_MAX_PAGE) int liyaofeiPage,
            @RequestParam(name="size",defaultValue="6") @Min(1) @Max(LIYAOFEI_MAX_SIZE) int liyaofeiSize) {
        return ApiResult.ok(liyaofeiUsers.liyaofeiPage(liyaofeiQ,liyaofeiEnabled,liyaofeiPage,liyaofeiSize));
    }
    @GetMapping("/activities") @Operation(summary="搜索活动并分页（管理员）")
    public ApiResult<LiyaofeiPage<ActivityView>> liyaofeiActivityPage(
            @RequestParam(name="q",required=false) @Size(max=64) String liyaofeiQ,
            @RequestParam(name="category",required=false) @Pattern(regexp=CATEGORY) String liyaofeiCategory,
            @RequestParam(name="status",required=false) @Pattern(regexp="open|closed") String liyaofeiStatus,
            @RequestParam(name="page",defaultValue="1") @Min(1) @Max(LIYAOFEI_MAX_PAGE) int liyaofeiPage,
            @RequestParam(name="size",defaultValue="6") @Min(1) @Max(LIYAOFEI_MAX_SIZE) int liyaofeiSize) {
        return ApiResult.ok(liyaofeiActivities.liyaofeiPage(liyaofeiQ,liyaofeiCategory,liyaofeiStatus,liyaofeiPage,liyaofeiSize));
    }
    @PostMapping("/activities") @ResponseStatus(HttpStatus.CREATED) @Operation(summary="新增课程活动（管理员）")
    public ApiResult<ActivityView> liyaofeiCreateActivity(@Valid @RequestBody LiyaofeiActivityCreate liyaofeiForm) {
        return ApiResult.created(liyaofeiActivities.liyaofeiCreate(liyaofeiForm));
    }
    @DeleteMapping("/activities/{id}") @Operation(summary="移除活动并保留报名收藏历史（管理员）")
    public ApiResult<Void> liyaofeiRemoveActivity(@PathVariable("id") @Pattern(regexp=SLUG) String liyaofeiId) {
        liyaofeiActivities.liyaofeiRemove(liyaofeiId);
        return ApiResult.ok(null);
    }
    @GetMapping("/stats/overview") @Operation(summary="从数据库统计各实体与预约状态（管理员）")
    public ApiResult<LiyaofeiOverview> liyaofeiOverview() {
        return ApiResult.ok(liyaofeiStats.liyaofeiOverview());
    }
}
