import React, { createContext } from 'react'

interface IAppTabContext {
    value: string;
    setValue: React.Dispatch<React.SetStateAction<string>>;
}

const AppTabContext = createContext<Partial<IAppTabContext>>({});

export const AppTabContextProvider = AppTabContext.Provider;

export default AppTabContext;