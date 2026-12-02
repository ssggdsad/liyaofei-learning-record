// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.auth;

import static cn.campus.motion.auth.UserDtos.*;
import cn.campus.motion.web.ApiException;
import cn.campus.motion.web.LiyaofeiPage;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private static final long TOKEN_SECONDS = 7200;
    public static final String ISSUER = "campus-motion-local";
    private final UserMapper users;
    private final PasswordEncoder encoder;
    private final JwtEncoder jwt;
    private final Clock clock;
    private final String dummyHash;
    private final LiyaofeiContactMapper liyaofeiContacts;
    public UserService(UserMapper users, PasswordEncoder encoder, JwtEncoder jwt, Clock clock,LiyaofeiContactMapper liyaofeiContacts) {
        this.liyaofeiContacts=liyaofeiContacts;
        this.users=users; this.encoder=encoder; this.jwt=jwt; this.clock=clock;
        this.dummyHash=encoder.encode(UUID.randomUUID().toString());
    }
    private UserAccount byUsername(String username) {
        return users.selectOne(Wrappers.<UserAccount>lambdaQuery().eq(UserAccount::getUsername, username.toLowerCase(Locale.ROOT)));
    }
    @Transactional public UserView register(UserRegistration form) {
        if ("campus_admin".equalsIgnoreCase(form.username())) throw ApiException.conflict("用户名已保留");
        var liyaofeiAccount=create(form.username(),form.password(),form.displayName(),form.studentId(),"STUDENT");
        if (form.email()!=null && !form.email().isBlank()) liyaofeiContacts.liyaofeiStore(liyaofeiAccount.getId(),form.email());
        return view(liyaofeiAccount);
    }
    private UserAccount create(String username, String password, String displayName, String studentId, String role) {
        safePassword(password);
        if (byUsername(username)!=null) throw ApiException.conflict("用户名已存在");
        var u=new UserAccount();
        u.setUsername(username.toLowerCase(Locale.ROOT));
        u.setPasswordHash(encoder.encode(password));
        u.setDisplayName(displayName.strip()); u.setStudentId(studentId==null?"":studentId);
        u.setAccountRole(role); u.setEnabled(true); u.setSports(""); u.setCreatedAt(LocalDateTime.now(clock));
        users.insert(u); return u;
    }
    private static void safePassword(String password) {
        if (password==null || password.codePointCount(0,password.length())<10 || password.length()>48 ||
            password.isBlank() || password.indexOf(0)>=0 || password.getBytes(StandardCharsets.UTF_8).length>72)
            throw ApiException.bad("密码至少 10 字符，且不能超过 72 字节");
    }
    @Transactional public void ensureAdministrator(String bootstrapPassword) {
        if (byUsername("campus_admin")!=null) return;
        create("campus_admin", bootstrapPassword, "课程管理员", "", "ADMIN");
    }
    public LoginSession login(LoginRequest form) {
        safePassword(form.password());
        var u=byUsername(form.username());
        boolean matches=encoder.matches(form.password(),u==null?dummyHash:u.getPasswordHash());
        if (u==null || !matches || !u.isEnabled() || u.isDeleted()) throw new ApiException(401,"用户名或密码错误，或账号不可用");
        Instant now=clock.instant();
        var claims=JwtClaimsSet.builder().issuer(ISSUER).subject(u.getId().toString()).audience(List.of(ISSUER))
            .issuedAt(now).expiresAt(now.plusSeconds(TOKEN_SECONDS)).claim("v",u.getAuthVersion()).build();
        String token=jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
        return new LoginSession(token,"Bearer",TOKEN_SECONDS,view(u));
    }
    public UserAccount require(long id) { return active(users.selectById(id)); }
    public UserAccount lock(long id) { return active(users.lockById(id)); }
    private static UserAccount active(UserAccount u) {
        if (u==null || !u.isEnabled() || u.isDeleted()) throw new ApiException(401,"账号不可用，请重新登录");
        return u;
    }
    public UserView profile(long id) { return liyaofeiSelfView(require(id)); }
    private UserView liyaofeiSelfView(UserAccount liyaofeiUser) {
        return view(liyaofeiUser,Objects.requireNonNullElse(liyaofeiContacts.liyaofeiRead(liyaofeiUser.getId()),""));
    }
    @Transactional public UserView editProfile(long id, ProfileUpdate form) {
        var u=lock(id); u.setDisplayName(form.displayName().strip());
        u.setStudentId(form.studentId()==null?"":form.studentId());
        u.setSports(String.join(",",new LinkedHashSet<>(form.preferredSports())));
        u.setNotifications(form.notifications()); users.updateById(u);
        if (form.email()!=null) {
            if (form.email().isBlank()) liyaofeiContacts.liyaofeiClear(id);
            else liyaofeiContacts.liyaofeiStore(id,form.email());
        }
        return liyaofeiSelfView(u);
    }
    @Transactional public void changePassword(long id, PasswordChange form) {
        safePassword(form.currentPassword()); safePassword(form.newPassword());
        var u=lock(id);
        if (!encoder.matches(form.currentPassword(), u.getPasswordHash())) throw ApiException.bad("原密码不正确");
        u.setPasswordHash(encoder.encode(form.newPassword())); u.setAuthVersion(u.getAuthVersion()+1); users.updateById(u);
    }
    public List<UserView> list(String q,Boolean enabled) {
        return users.selectList(liyaofeiFilter(q,enabled).orderByDesc(UserAccount::getId).last("LIMIT 200")).stream().map(UserService::view).toList();
    }
    public LiyaofeiPage<UserView> liyaofeiPage(String liyaofeiQ,Boolean liyaofeiEnabled,int liyaofeiPage,int liyaofeiSize) {
        var liyaofeiLimit=LiyaofeiPage.liyaofeiLimit(liyaofeiPage,liyaofeiSize);
        var liyaofeiWhere=liyaofeiFilter(liyaofeiQ,liyaofeiEnabled);
        long liyaofeiTotal=users.selectCount(liyaofeiWhere);
        var liyaofeiRows=users.selectList(liyaofeiWhere.orderByDesc(UserAccount::getId).last(liyaofeiLimit)).stream().map(UserService::view).toList();
        return new LiyaofeiPage<>(liyaofeiRows,liyaofeiTotal,liyaofeiPage,liyaofeiSize);
    }
    private com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<UserAccount> liyaofeiFilter(String q,Boolean enabled) {
        var w=Wrappers.<UserAccount>lambdaQuery().eq(UserAccount::isDeleted,false);
        if (q!=null && !q.isBlank()) w.and(x->x.like(UserAccount::getUsername,q.strip()).or().like(UserAccount::getDisplayName,q.strip()));
        if (enabled!=null) w.eq(UserAccount::isEnabled,enabled);
        return w;
    }
    public UserView detail(long id) {
        var u=users.selectById(id);
        if (u==null || u.isDeleted()) throw ApiException.notFound("用户不存在");
        return view(u);
    }
    private UserAccount manage(long id) {
        var u=users.lockById(id);
        if (u==null || u.isDeleted()) throw ApiException.notFound("用户不存在");
        if (!"STUDENT".equals(u.getAccountRole())) throw ApiException.denied("不能在这里修改管理员账号");
        return u;
    }
    @Transactional public UserView edit(long id, ManagedUserUpdate form) {
        var u=manage(id);
        u.setDisplayName(form.displayName().strip()); u.setStudentId(form.studentId()==null?"":form.studentId());
        if (u.isEnabled()!=form.enabled()) u.setAuthVersion(u.getAuthVersion()+1);
        u.setEnabled(form.enabled()); users.updateById(u); return view(u);
    }
    @Transactional public void remove(long id) {
        var u=manage(id); u.setDeleted(true); u.setEnabled(false);
        u.setAuthVersion(u.getAuthVersion()+1); users.updateById(u);
    }
    private static UserView view(UserAccount u) { return view(u,null); }
    private static UserView view(UserAccount u,String liyaofeiEmail) {
        return new UserView(u.getId(),u.getUsername(),u.getDisplayName(),u.getStudentId(),u.getAccountRole(),u.isEnabled(),
            u.getSports().isBlank()?List.of():List.of(u.getSports().split(",")),u.isNotifications(),u.getCreatedAt(),liyaofeiEmail);
    }
}
