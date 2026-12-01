import { paymentsCollection, type IPayment } from "./payment.model.ts"

const loadAllPayments = async(): Promise<IPayment[]> => {
    return paymentsCollection.find({}).toArray();
}

export default {
    loadAllPayments,
}