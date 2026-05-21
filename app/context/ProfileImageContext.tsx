// import React, { createContext, useState, useContext } from 'react';

// // Define the type for the context
// interface ProfileImageContextType {
//   profileImage: string | null;
//   updateProfileImage: (imageUrl: string) => void;
// }

// // Create the context with a default value
// const ProfileImageContext = createContext<ProfileImageContextType | undefined>(undefined);

// export const ProfileImageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [profileImage, setProfileImage] = useState<string | null>(null);

//   const updateProfileImage = (imageUrl: string) => {
//     setProfileImage(imageUrl);
//   };

//   return (
//     <ProfileImageContext.Provider value={{ profileImage, updateProfileImage }}>
//       {children}
//     </ProfileImageContext.Provider>
//   );
// };

// export const useProfileImage = (): ProfileImageContextType => {
//   const context = useContext(ProfileImageContext);
//   if (context === undefined) {
//     throw new Error('useProfileImage must be used within a ProfileImageProvider');
//   }
//   return context;
// };



import React, { createContext, useState, useContext } from 'react';

interface ProfileImageContextType {
  profileImage: string | null;
  updateProfileImage: (imageUrl: string | null) => void;
}

const ProfileImageContext = createContext<ProfileImageContextType | undefined>(undefined);

export const ProfileImageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const updateProfileImage = (imageUrl: string | null) => {
    setProfileImage(imageUrl);
  };

  return (
    <ProfileImageContext.Provider value={{ profileImage, updateProfileImage }}>
      {children}
    </ProfileImageContext.Provider>
  );
};

export const useProfileImage = (): ProfileImageContextType => {
  const context = useContext(ProfileImageContext);
  if (context === undefined) {
    throw new Error('useProfileImage must be used within a ProfileImageProvider');
  }
  return context;
};
