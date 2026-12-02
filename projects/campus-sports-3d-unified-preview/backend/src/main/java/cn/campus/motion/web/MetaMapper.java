// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.web;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface MetaMapper {
    @Select("SELECT meta_value FROM campus_meta WHERE meta_key='venue_revision'") long venueRevision();
    @Update("UPDATE campus_meta SET meta_value=meta_value+1 WHERE meta_key='venue_revision'") int advanceVenues();
    @Select("SELECT meta_value FROM campus_meta WHERE meta_key='sample_data' FOR UPDATE") int sampleVersionForUpdate();
    @Update("UPDATE campus_meta SET meta_value=1 WHERE meta_key='sample_data'") int markSeeded();
}
