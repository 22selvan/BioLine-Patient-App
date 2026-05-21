 export function validateTranformer(
    data,
  ) {
    return data.map(item => ({
      Service_Code: item.Service_Code,
      Service_Amount: item.T_Sub_Total,
    }));
  }

export function orderTransformer(data){
  return data.map((item) => ({
    Service_Type: item?.Service_Type,
    Service_Code: item?.Service_Code,
    Service_Amount: item?.Amount,
    Service_Discount: item?.Discount_Amount,
    Std_Price: item?.Std_Price,
    Primary_Share: item?.Primary_Share,
    Patient_Share: item?.Patient_Share,
    Test_VAT: item?.Test_VAT,
    Patient_VAT: item?.Patient_VAT,
    Aid_VAT: item?.Aid_VAT,           
    T_Round_off: item?.T_Round_off
  }));
}
