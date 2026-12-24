import React, { useState } from 'react';
import { PROFILE } from '../data/portfolio';

/**
 * Displays the owner's profile photo from `public/profile.png` with clean
 * `object-fit: cover` framing, falling back gracefully to the "VR" monogram
 * if the image fails to load.
 */
export default function ProfileAvatar({
  className = '',
  size,
  alt = PROFILE.name,
  showStatus = false,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const style = size ? { width: size, height: size } : undefined;

  if (PROFILE.photo && !imgFailed) {
    return (
      <div className={`profile-avatar-wrap ${className}`} style={style}>
        <div className="profile-avatar-frame">
          <img
            src={PROFILE.photo}
            alt={alt}
            className="profile-avatar-img"
            onError={() => setImgFailed(true)}
            loading="eager"
            decoding="async"
          />
        </div>
        {showStatus && <span className="profile-avatar-dot" aria-label="Available" />}
      </div>
    );
  }

  return (
    <div className={`profile-avatar-wrap ${className}`} style={style}>
      <div className="profile-avatar-frame is-fallback" aria-label={alt}>
        <span>VR</span>
      </div>
      {showStatus && <span className="profile-avatar-dot" aria-label="Available" />}
    </div>
  );
}
