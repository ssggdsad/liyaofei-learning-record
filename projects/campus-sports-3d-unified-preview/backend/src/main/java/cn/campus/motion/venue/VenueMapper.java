// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.venue;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.*;
@Mapper public interface VenueMapper extends BaseMapper<Venue> {
    @Select("SELECT id FROM venue WHERE id=#{id} FOR UPDATE") String lockId(String id);
    @Select("""
        SELECT COUNT(*) FROM activity a WHERE a.venue_id=#{liyaofeiId}
          AND (a.status='open' OR EXISTS (SELECT 1 FROM activity_membership m WHERE m.activity_id=a.id AND m.joined=TRUE))
          AND TIMESTAMP(a.scheduled_date, a.end_time)>#{liyaofeiNow}
          AND NOT EXISTS (SELECT 1 FROM liyaofei_activity_archive x WHERE x.activity_id=a.id)
        """)
    long liyaofeiCountUpcomingActivities(@Param("liyaofeiId") String liyaofeiId,
                                        @Param("liyaofeiNow") java.time.LocalDateTime liyaofeiNow);
}
