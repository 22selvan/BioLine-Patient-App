


// import React, { createContext, useState, useContext, ReactNode } from 'react';

// // Define the shape of the location object
// interface Location {
//     latitude: number;
//     longitude: number;
// }

// // Define the shape of the context
// interface LocationContextType {
//     location: Location;
//     setLocation: React.Dispatch<React.SetStateAction<Location>>;
// }

// // Create a context for the location with a default value
// const LocationContext = createContext<LocationContextType | undefined>(undefined);

// // Define the props for the provider component
// interface LocationProviderProps {
//     children: ReactNode;
// }

// // Create a provider component
// export const LocationProvider: React.FC<LocationProviderProps> = ({ children }) => {
//     const [location, setLocation] = useState<Location>({
//         latitude: 23.885942,
//         longitude: 45.079162,
//     });

//     return (
//         <LocationContext.Provider value={{ location, setLocation }}>
//             {children}
//         </LocationContext.Provider>
//     );
// };

// // Custom hook to use the location context
// export const useLocation = (): LocationContextType => {
//     const context = useContext(LocationContext);
//     if (context === undefined) {
//         throw new Error('useLocation must be used within a LocationProvider');
//     }
//     return context;
// };




// import React, { createContext, useState, useContext, ReactNode } from 'react';

// // Define the shape of the location object
// interface Location {
//     latitude: number;
//     longitude: number;
// }

// // Define the shape of the context
// interface LocationContextType {
//     location: Location;
//     setLocation: React.Dispatch<React.SetStateAction<Location>>;
//     address: string;
//     setAddress: React.Dispatch<React.SetStateAction<string>>;
// }

// // Create a context for the location with a default value
// const LocationContext = createContext<LocationContextType | undefined>(undefined);

// // Define the props for the provider component
// interface LocationProviderProps {
//     children: ReactNode;
// }

// // Create a provider component
// export const LocationProvider: React.FC<LocationProviderProps> = ({ children }) => {
//     const [location, setLocation] = useState<Location>({
//         latitude: 23.885942,
//         longitude: 45.079162,
//     });
//     const [address, setAddress] = useState<string>('');

//     return (
//         <LocationContext.Provider value={{ location, setLocation, address, setAddress }}>
//             {children}
//         </LocationContext.Provider>
//     );
// };

// // Custom hook to use the location context
// export const useLocation = (): LocationContextType => {
//     const context = useContext(LocationContext);
//     if (context === undefined) {
//         throw new Error('useLocation must be used within a LocationProvider');
//     }
//     return context;
// };



import React, { createContext, useState, useContext, ReactNode } from 'react';

// Define the shape of the location object
interface Location {
    latitude: number;
    longitude: number;
}

// Define the shape of the context
interface LocationContextType {
    location: Location;
    setLocation: React.Dispatch<React.SetStateAction<Location>>;
    address: string;
    setAddress: React.Dispatch<React.SetStateAction<string>>;
}

// Create a context for the location with a default value
const LocationContext = createContext<LocationContextType | undefined>(undefined);

// Define the props for the provider component
interface LocationProviderProps {
    children: ReactNode;
}

// Create a provider component
export const LocationProvider: React.FC<LocationProviderProps> = ({ children }) => {
    const [location, setLocation] = useState<Location>({
        latitude: 24.68209,
        longitude: 46.686503,
    });
    const [address, setAddress] = useState<string>('');

    return (
        <LocationContext.Provider value={{ location, setLocation, address, setAddress }}>
            {children}
        </LocationContext.Provider>
    );
};

// Custom hook to use the location context
export const useLocation = (): LocationContextType => {
    const context = useContext(LocationContext);
    if (context === undefined) {
        throw new Error('useLocation must be used within a LocationProvider');
    }
    return context;
};


