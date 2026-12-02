// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.venue;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public final class VenueDtos {
    private VenueDtos() { }
    public static final String SLUG = "[a-z0-9][a-z0-9-]{1,41}";
    public static final String CATEGORY = "跑步|篮球|羽毛球|健身";
    public record VenueFields(@NotBlank @Size(max=80) String name,@NotBlank @Pattern(regexp=CATEGORY) String category,
        @NotBlank @Size(max=120) String location,@NotBlank @Size(max=1200) String description,@NotNull Boolean open,
        @NotNull @Size(min=1,max=8) List<@NotBlank @Size(max=48) String> facilities,
        @NotNull @Size(min=1,max=8) List<@NotBlank @Size(max=96) String> rules) { }
    public record VenueCreateRequest(@NotBlank @Pattern(regexp=SLUG) String id,@NotNull @Valid VenueFields venue,
                         @NotNull @Min(1) @Max(240) Integer capacity) { }
    public record SlotView(String id,String label,String start,String end,int capacity) { }
    public record VenueView(String id,String name,String category,String image,String location,boolean open,
                       String description,List<String> facilities,List<String> rules,List<SlotView> slots) { }
}
