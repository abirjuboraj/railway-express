declare module "sslcommerz-lts" {
  export type SSLCommerzInitResponse = {
    GatewayPageURL?: string;
    status?: string;
    failedreason?: string;
    [key: string]: unknown;
  };

  export default class SSLCommerzPayment {
    constructor(
      storeId: string | undefined,
      storePass: string | undefined,
      isLive?: boolean
    );

    init(data: Record<string, unknown>): Promise<SSLCommerzInitResponse>;
    validate(data: { val_id: string }): Promise<Record<string, unknown>>;
  }
}
