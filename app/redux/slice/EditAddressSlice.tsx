import { createSlice } from '@reduxjs/toolkit';
import { AddPatientAddressService } from '../service/AddPatientAddressService';


const initialState = {
    editAddress: [],
};

export const EditAddressSlice = createSlice({
    name: 'editAddress',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            AddPatientAddressService.endpoints.AddPatientAddress.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------EditAddress---------------->',
                        payload.Message,
                    );
                    state.editAddress = payload.Message;
                }
            },
        );
    },
});

export const { } = EditAddressSlice.actions;

export default EditAddressSlice.reducer;