import { createSlice } from '@reduxjs/toolkit';
import { Get_Frequent } from '../service/Get_Frequent';
import { get_Branch } from '../service/GetBranch';
 
const initialState = {
    getBranch: [],
};
 
export const GetBranchSlice = createSlice({
    name: 'getBranch',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            get_Branch.endpoints.Branch.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------Get_Branch---------------->',
                        payload.Message,
                    );
                    state.getBranch = payload.Message;
                }
            },
        );
    },
});
 
export const { } = GetBranchSlice.actions;
 
export default GetBranchSlice.reducer;