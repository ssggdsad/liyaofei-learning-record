// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.web;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface LiyaofeiOverviewMapper {
    record LiyaofeiOverview(long venues, long activities, long users, long confirmed, long cancelled) {
        @JsonProperty("bookings") public long liyaofeiBookings() { return confirmed + cancelled; }
    }
    @Select("""
        SELECT (SELECT COUNT(*) FROM venue WHERE deleted=FALSE) AS venues,
               (SELECT COUNT(*) FROM activity a WHERE NOT EXISTS
                   (SELECT 1 FROM liyaofei_activity_archive x WHERE x.activity_id=a.id)) AS activities,
               (SELECT COUNT(*) FROM campus_user WHERE deleted=FALSE) AS users,
               COUNT(CASE WHEN status='confirmed' THEN 1 END) AS confirmed,
               COUNT(CASE WHEN status='cancelled' THEN 1 END) AS cancelled
        FROM booking_order
        """)
    LiyaofeiOverview liyaofeiOverview();
}
