import { createSlice } from '@reduxjs/toolkit';
import { MemberAddressListService } from '../service/MemberAddressListService';

const initialState = {
    memberAddressList: [],
};

export const MemberAddressListSlice = createSlice({
    name: 'memberAddressList',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            MemberAddressListService.endpoints.MemberAddressList.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS---------MemberAddressList---------------->',
                        payload.Message,
                    );
                    state.memberAddressList = payload.Message;
                }
            },
        );
    },
});

export const { } = MemberAddressListSlice.actions;

export default MemberAddressListSlice.reducer;


