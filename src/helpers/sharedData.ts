let sharedData: any;

export const setSharedData = (decodedData: any) => {
    console.log(decodedData,"SharedData")
    sharedData = {
        phone: decodedData?.senderPhoneNumber,
        time: decodedData?.sendTime,
        message: decodedData?.text,
    };
};
//      timestamp: new Date().toISOString(),
export const getSharedData = () => {
    return sharedData;
};
