// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.booking;

import cn.campus.motion.venue.VenueDtos;
import jakarta.validation.constraints.*;
import java.time.*;
import lombok.Data;

public final class BookingDtos {
    private BookingDtos() { }
    public record BookingCreateRequest(@NotBlank @Pattern(regexp=VenueDtos.SLUG) String venueId,@NotNull LocalDate date,
                         @NotBlank @Pattern(regexp="[a-z0-9-]{2,24}") String slotId) { }
    public record BookingView(String id,long userId,String venueId,String venueName,LocalDate date,String slotId,
                       String start,String end,String status,Instant createdAt,Instant cancelledAt) { }
    @Data public static class SlotOccupancy {
        private String venueId;
        private String slotId;
        private LocalDate date;
        private int reserved;
    }
}
