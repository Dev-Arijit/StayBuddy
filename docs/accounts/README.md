# StayBuddy profiles and settings

These captures use disposable accounts. The avatar upload test uses an existing room photograph as sample input. Accounts without photos display initials.

| Student · Light | Student · Dark |
| --- | --- |
| ![My Profile](student-profile.png) | ![My Profile](student-profile-dark.png) |
| ![General](student-general.png) | ![General](student-general-dark.png) |

| Property owner | Property owner |
| --- | --- |
| ![My Profile](owner-profile.png) | ![Account Settings](owner-general.png) |

| Account controls | Account controls |
| --- | --- |
| ![Edit profile](edit.png) | ![Photo preview](preview.png) |
| ![Security](security.png) | ![Notifications](notifications.png) |
| ![Appearance](appearance.png) | |

| Mobile profile | Mobile settings |
| --- | --- |
| ![Profile](mobile-profile.png) | ![Settings](mobile-general.png) |

## Integration

Both roles share ProfilePage, ProfileForm, Settings, AccountArt and Avatar. AuthContext owns the current user. Authenticated preference writes are reflected in the local theme cache and existing Theme controls. The document still reads stay-theme before React mounts. The saved account preference takes precedence after authentication. An account without a preference follows the existing browser preference or System.

| Endpoint | Purpose |
| --- | --- |
| GET /api/auth/me | Own profile, theme and in-app preferences |
| PUT /api/users/profile | Only permitted profile fields, excluding role and email |
| PATCH /api/users/preferences | Theme or individual role-specific notification switches |
| POST /api/users/avatar | Multipart field avatar |
| DELETE /api/users/avatar | Remove the current photo |
| PUT /api/auth/change-password | currentPassword, newPassword and confirm. Returns a fresh token |

The existing User schema adds location, businessName, theme, notifications and a non-selected avatarKey. The existing avatar field contains the image URL. No migration is needed. Booking events and messages can record a muted flag for the recipient. An absent flag preserves existing alerts. Message unread counts and actionable booking counts are independent of bell preferences.

Profile and name events cause fresh authenticated reads. Event streams contain no profile contents. Booking and chat views request the participant fields they display. Updating a profile does not rewrite agreed booking prices.

## Storage and deployment

Install the locked backend dependencies, including Sharp, on the target platform. Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET together. If all are absent, the server serves resized WebP images from a separate MongoDB collection using opaque image URLs. Photo URLs act as public image links. Keep the database and Cloudinary administration credentials private.

Only JPEG, PNG and WebP images up to 5 MB and 24 megapixels are accepted. The server decodes, rotates, crops and re-encodes each image at 384 × 384. It stores the new image before swapping the account reference and then attempts to clean up the displaced image. Monitor server logs for cleanup failures. Password and upload throttles are per server process.

## Verification

Chrome checked both roles at 390, 768, 1024, 1366, 1440 and 1920 pixels. The browser sessions and backend regression tests used a disposable database. The live Cloudinary service was intentionally excluded. Backend tests in backend/test/account.test.js and backend/test/workflows.test.js require STAY_TEST=isolated and a dedicated API at localhost:5189 for integration coverage. Never point these tests at a real account database.
