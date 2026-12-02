// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.activity;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.*;
@Mapper public interface ActivityMapper extends BaseMapper<Activity> {
    @Select("SELECT id FROM activity WHERE id=#{id} FOR UPDATE") String lockId(String id);
    @Select("SELECT COUNT(*) FROM liyaofei_activity_archive WHERE activity_id=#{liyaofeiId}")
    long liyaofeiArchived(String liyaofeiId);
    @Insert("INSERT INTO liyaofei_activity_archive (activity_id) VALUES (#{liyaofeiId})")
    int liyaofeiArchive(String liyaofeiId);
}
