// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.web;

import java.util.List;

/** A one-based page and the size of the filtered set, before LIMIT/OFFSET. */
public record LiyaofeiPage<T>(List<T> items, long total, int page, int size) {
    public static final int LIYAOFEI_MAX_PAGE = 10000;
    public static final int LIYAOFEI_MAX_SIZE = 50;

    public static String liyaofeiLimit(int liyaofeiPage, int liyaofeiSize) {
        if (liyaofeiPage < 1 || liyaofeiPage > LIYAOFEI_MAX_PAGE || liyaofeiSize < 1 || liyaofeiSize > LIYAOFEI_MAX_SIZE) {
            throw ApiException.bad("分页参数不正确");
        }
        return "LIMIT " + liyaofeiSize + " OFFSET " + ((liyaofeiPage - 1) * liyaofeiSize);
    }
}
