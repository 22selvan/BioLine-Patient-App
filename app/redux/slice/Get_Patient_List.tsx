import { createSlice } from '@reduxjs/toolkit';
import { Get_Patient_List } from '../service/Get_Patient_List';

 
const initialState = {
    getPatientList: [],
};
 
export const GetPatientListSlice = createSlice({
    name: 'getPatientList',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            Get_Patient_List.endpoints.getPatientList.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------Get_Frequent---------------->',
                        payload.Message,
                    );
                    state.getPatientList = payload.Message;
                }
            },
        );
    },
});
 
export const { } = GetPatientListSlice.actions;
 
export default GetPatientListSlice.reducer;