import { createSlice } from '@reduxjs/toolkit';
import { AddPatientAddressService } from '../service/AddPatientAddressService';


const initialState = {
    addPatientAddress: [],
};

export const AddPatientAddressSlice = createSlice({
    name: 'addPatientAddress',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            AddPatientAddressService.endpoints.AddPatientAddress.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------AddPatientAddress---------------->',
                        payload.Message,
                    );
                    state.addPatientAddress = payload.Message;
                }
            },
        );
    },
});

export const { } = AddPatientAddressSlice.actions;

export default AddPatientAddressSlice.reducer;