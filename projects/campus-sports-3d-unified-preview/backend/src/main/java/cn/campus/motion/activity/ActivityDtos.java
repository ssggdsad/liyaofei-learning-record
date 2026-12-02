// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.activity;

import jakarta.validation.constraints.*;
import jakarta.validation.Valid;
import static cn.campus.motion.venue.VenueDtos.*;
import java.time.*;
import java.util.List;

public final class ActivityDtos {
    private ActivityDtos() { }
    public record ActivityView(String id,String venueId,String title,String category,String image,String location,
        LocalDate scheduledDate,long dayOffset,String startTime,String endTime,int capacity,long enrolled,
        String status,String description,List<String> rules) { }
    public record ActivityChoice(@NotNull Boolean enabled) { }
    public record ActivityState(List<String> joined,List<String> favorites) { }
    public record ActivityUpdate(@NotBlank @Size(max=40) String title,@NotBlank @Size(max=80) String location,
         @NotNull @Min(1) @Max(999) Integer capacity,@NotBlank @Pattern(regexp="open|closed") String status,
         @NotNull LocalTime startTime,@NotNull LocalTime endTime,LocalDate scheduledDate,
         @Pattern(regexp=SLUG) String venueId,@Pattern(regexp=CATEGORY) String category,
         @Size(min=1,max=1200) String description,
         @Size(min=1,max=8) List<@NotBlank @Size(max=96) String> rules) { }
    public record LiyaofeiActivityCreate(@NotBlank @Pattern(regexp=SLUG) String id,
                                      @NotNull @Valid ActivityUpdate activity) { }
}
