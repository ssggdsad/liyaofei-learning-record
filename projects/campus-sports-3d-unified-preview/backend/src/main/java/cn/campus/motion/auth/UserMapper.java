// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.auth;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface UserMapper extends BaseMapper<UserAccount> {
    @Select("SELECT * FROM campus_user WHERE id=#{id} FOR UPDATE") UserAccount lockById(long id);
}
