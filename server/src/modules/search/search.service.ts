import { trainCollection, type ITrain } from "./search.model.ts";

export const listAllTrains = async (): Promise<ITrain[]> => {
  return trainCollection
    .find({ isActive: true })
    .sort({ departureTime: 1 })
    .toArray();
};

export const searchTrainsByRoute = async (from: string, to: string): Promise<ITrain[]> => {
  return trainCollection
    .find({
      isActive: true,
      origin: { $regex: `^${escapeRegExp(from.trim())}$`, $options: "i" },
      destination: { $regex: `^${escapeRegExp(to.trim())}$`, $options: "i" },
    })
    .sort({ departureTime: 1 })
    .toArray();
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
