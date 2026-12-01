
import { trainCollection, type ITrain } from "./train.model.ts";



export const loadAllTrains = async(): Promise<ITrain[]> => {
    return trainCollection.find({}).toArray();
}



export default {
    loadAllTrains,
}