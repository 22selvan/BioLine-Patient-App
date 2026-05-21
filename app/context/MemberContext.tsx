import React, { createContext, useContext, useState } from 'react';

interface Member {
  UserName: string;
  Firm_No: string;
  External_PtId: string | null;
  Pt_Name: string;
  First_Name: string;
  Middle_Name: string | null;
  Sur_Name: string;
  Title_Code: string;
  TitleDesc: string;
  IsVIP: number;
  Dob: string;
  RelationShip_Code: string;
  Gender: string;
  Email_Id: string | null;
  Street: string | null;
  Place: string | null;
  City: string | null;
  State: string | null;
  Mobile_No: string;
  Pin: string | null;
  Land_Mark: string | null;
  Country: string | null;
  Phone: string | null;
  Nationality: string;
  Passport_No: string | null;
  MedicalAid_No: string | null;
  Ref_Code: string | null;
  Ref_Type: string;
  National_Id: string | null;
  Error: string | null;
  Pt_Code: string;
  Old_Pt_Code: string | null;
  Dept_Code: string | null;
  UserType: string;
  Start_Index: number;
  Page_Count: number;
  SID_No: string | null;
  SID_Date: string | null;
  Location: string | null;
  Latitude: string | null;
  Longitude: string | null;
  UID: string | null;
  Link_Pt_Code: string | null;
  TestInformation: string | null;
  PatientRegInfo: string | null;
}

interface MemberContextType {
  member: Member | null;
  setMember: React.Dispatch<React.SetStateAction<Member | null>>;
}

const MemberContext = createContext<MemberContextType | undefined>(undefined);

export const useMember = () => {
  const context = useContext(MemberContext);
  if (!context) {
    throw new Error('useMember must be used within a MemberProvider');
  }
  return context;
};

export const MemberProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [member, setMember] = useState<Member | null>(null);

  return (
    <MemberContext.Provider value={{ member, setMember }}>
      {children}
    </MemberContext.Provider>
  );
};
