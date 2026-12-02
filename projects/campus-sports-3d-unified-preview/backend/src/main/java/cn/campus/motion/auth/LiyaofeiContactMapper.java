// 李垚飞 · 24001010723 · 2026-12-01
package cn.campus.motion.auth;

import org.apache.ibatis.annotations.*;

@Mapper
public interface LiyaofeiContactMapper {
    @Select("SELECT email FROM liyaofei_user_contact WHERE user_id=#{liyaofeiUser}")
    String liyaofeiRead(long liyaofeiUser);

    @Insert("""
        INSERT INTO liyaofei_user_contact (user_id,email) VALUES (#{liyaofeiUser},#{liyaofeiEmail})
        ON DUPLICATE KEY UPDATE email=#{liyaofeiEmail}
        """)
    int liyaofeiStore(@Param("liyaofeiUser") long liyaofeiUser,@Param("liyaofeiEmail") String liyaofeiEmail);

    @Delete("DELETE FROM liyaofei_user_contact WHERE user_id=#{liyaofeiUser}")
    int liyaofeiClear(long liyaofeiUser);
}
