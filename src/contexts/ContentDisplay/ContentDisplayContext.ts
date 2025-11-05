import BannnerDisplayModel from "@models/BannerModel/BannerDisplayModel";
import BroadcastDisplayModel from "@models/BroadcastModel/BroadcastDisplayModel";
import { LandingPageDisplayModel } from "@models/LandingPage/LandingPageDisplayModel";
import { createContext } from "react";

interface IContentDisplayContext {
    landingPage: LandingPageDisplayModel;
    banner: BannnerDisplayModel[];
    broadcast: BroadcastDisplayModel[];
}

const ContentDisplayContext = createContext<Partial<IContentDisplayContext>>({})

export const ContentDisplayContextProvider = ContentDisplayContext.Provider;

export default ContentDisplayContext;