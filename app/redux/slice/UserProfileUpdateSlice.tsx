import { createSlice } from '@reduxjs/toolkit';
import { UserProfileUpdateService } from '../service/UserProfileUpdateService';

const initialState = {
    userProfileUpdate: [],
};

export const UserProfileUpdateSlice = createSlice({
    name: 'userProfileUpdate',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            UserProfileUpdateService.endpoints.UserProfileUpdate.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------UserProfileUpdate---------------->',
                        payload.Message,
                    );
                    state.userProfileUpdate = payload.Message;
                }
            },
        );
    },
});

export const { } = UserProfileUpdateSlice.actions;

export default UserProfileUpdateSlice.reducer;
