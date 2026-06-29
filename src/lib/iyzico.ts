// İyzico ödeme entegrasyonu
import Iyzipay from "iyzipay";

// İyzico client oluştur
const iyzipay = new Iyzipay({
  apiKey: process.env.IYZICO_API_KEY || "",
  secretKey: process.env.IYZICO_SECRET_KEY || "",
  uri: process.env.IYZICO_BASE_URL || "https://sandbox-api.iyzipay.com",
});

export default iyzipay;

// İyzico ödeme isteği oluşturma yardımcı fonksiyonu
export interface PaymentRequestParams {
  price: number;
  paidPrice: number;
  basketId: string;
  buyer: {
    id: string;
    name: string;
    surname: string;
    email: string;
    identityNumber: string;
    registrationAddress: string;
    ip: string;
    city: string;
    country: string;
  };
  shippingAddress: {
    contactName: string;
    city: string;
    address: string;
  };
  billingAddress: {
    contactName: string;
    city: string;
    address: string;
  };
  basketItems: {
    id: string;
    name: string;
    category1: string;
    itemType: string;
    price: number;
  }[];
}

export function createPaymentRequest(params: PaymentRequestParams) {
  return {
    locale: Iyzipay.LOCALE.TR,
    conversationId: params.basketId,
    price: params.price.toFixed(2),
    paidPrice: params.paidPrice.toFixed(2),
    currency: Iyzipay.CURRENCY.TRY,
    installment: "1",
    basketId: params.basketId,
    paymentChannel: Iyzipay.PAYMENT_CHANNEL.WEB,
    paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
    buyer: {
      id: params.buyer.id,
      name: params.buyer.name,
      surname: params.buyer.surname,
      gsmNumber: "+905350000000",
      email: params.buyer.email,
      identityNumber: params.buyer.identityNumber,
      lastLoginDate: new Date().toISOString().split("T")[0] + " 12:00:00",
      registrationDate: "2020-01-01 12:00:00",
      registrationAddress: params.buyer.registrationAddress,
      ip: params.buyer.ip,
      city: params.buyer.city,
      country: params.buyer.country,
      zipCode: "34000",
    },
    shippingAddress: {
      contactName: params.shippingAddress.contactName,
      city: params.shippingAddress.city,
      country: "Turkey",
      address: params.shippingAddress.address,
      zipCode: "34000",
    },
    billingAddress: {
      contactName: params.billingAddress.contactName,
      city: params.billingAddress.city,
      country: "Turkey",
      address: params.billingAddress.address,
      zipCode: "34000",
    },
    basketItems: params.basketItems.map((item) => ({
      id: item.id,
      name: item.name,
      category1: item.category1,
      itemType: Iyzipay.BASKET_ITEM_TYPE.PHYSICAL,
      price: item.price.toFixed(2),
    })),
  };
}
