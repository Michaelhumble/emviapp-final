import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sanitizeRedirect, authEntryPath } from '../src/utils/redirectSanitizer.ts';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('marketplace sign-in and registration keep the safe owner and job return paths',()=>{
 for(const path of ['/','/sell-salon','/post-job','/jobs/abc','/salons/abc','/dashboard/salon']) assert.equal(sanitizeRedirect(path),path);
 assert.equal(authEntryPath('/signin','/sell-salon'),'/signin?redirect=%2Fsell-salon');
 assert.equal(authEntryPath('/auth/signup','/jobs/abc'),'/auth/signup?redirect=%2Fjobs%2Fabc');
 assert.equal(sanitizeRedirect('https://www.emvi.app/sell-salon?redirect=https://evil.example'),'/sell-salon');
 for(const target of ['//evil.example','/\\evil.example','https://evil.example/jobs','https://www.emvi.app.evil.example/jobs','/jobs/../../auth/signin','/jobs/%2e%2e/auth/signin','/jobs/%2f%2fevil.example','/signin','/jobs?x='+ 'a'.repeat(300)]) assert.equal(sanitizeRedirect(target),'/jobs',target);
 assert.equal(sanitizeRedirect('/salons?city=houston-tx&next=/signin'),'/salons?city=houston-tx');
});
test('authentication does not advertise unverified testimonials or random signup counts',()=>{
 const login=read('src/components/auth/SignInForm.tsx');
 assert.doesNotMatch(login,/Maria S\.|3 days|Industry Trusted|100% Free/);
 assert.doesNotMatch(read('src/components/trust/Testimonials.tsx'),/testimonials\.json|ratingValue|reviewBody|application\/ld\+json/);
 const premium=read('src/pages/auth/PremiumSignupPage.tsx');
 assert.match(premium,/<Navigate to=\{authEntryPath\("\/auth\/signup", redirect\)\}/);
 assert.doesNotMatch(premium,/Math.random|liveCounter|1,200\+|3x Faster/);
 assert.doesNotMatch(read('src/pages/auth/NewSignUp.tsx'),/console\.(log|error)\(/);
});
test('preserve redirect in login, signup and OAuth; wait for a real verified session',()=>{
 assert.match(read('src/components/auth/SignInForm.tsx'),/navigate\(sanitizeRedirect\(redirectUrl\)/);
 const signup=read('src/pages/auth/SignUp.tsx');
 assert.match(signup,/if \(!data.session\)/);
 assert.match(signup,/emailRedirectTo:.*redirect.*encodeURIComponent\(redirect\)/);
 assert.match(signup,/authEntryPath\("\/signin", redirect\)/);
 const callback=read('src/pages/auth/OAuthCallback.tsx');
 assert.match(callback,/exchangeCodeForSession\(code\)/);
 assert.doesNotMatch(callback,/exchangeCodeForSession\(window.location.href\)/);
 assert.match(callback,/sanitizeRedirect\(requested\)/);
 assert.match(read('src/services/auth.ts'),/if \(error\) throw error/);
});
test('phone OTP remains disabled until the SMS service is configured and verified',()=>{
 assert.match(read('src/utils/authConfig.ts'),/hasSmsProvider = false/);
});
