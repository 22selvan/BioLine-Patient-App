import { createSlice } from '@reduxjs/toolkit';
import { AddressTypeService } from '../service/GetAddressTypeService';

const initialState = {
    addressType: [],
};

export const AddressTypeSlice = createSlice({
    name: 'addressType',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            AddressTypeService.endpoints.AddressType.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------AddressType---------------->',
                        payload.Message,
                    );
                    state.addressType = payload.Message;
                }
            },
        );
    },
});

export const { } = AddressTypeSlice.actions;

export default AddressTypeSlice.reducer;


