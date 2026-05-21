import { createSlice } from '@reduxjs/toolkit';
import { creat_Password } from '../service/CreatePassword';
import { AddPatientAddressService } from '../service/AddPatientAddressService';
import { DeleteAddressService } from '../service/DeleteAddressService';


const initialState = {
    deleteAddress: [],
};

export const DeleteAddressSlice = createSlice({
    name: 'deleteAddress',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            DeleteAddressService.endpoints.DeleteAddress.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------DeleteAddress---------------->',
                        payload.Message,
                    );
                    state.deleteAddress = payload.Message;
                }
            },
        );
    },
});

export const { } = DeleteAddressSlice.actions;

export default DeleteAddressSlice.reducer;