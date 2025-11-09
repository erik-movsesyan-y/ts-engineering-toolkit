import React from 'react';

import {GridRowParams, GridActionsCellItem, GridColDef, GridValidRowModel, GridRowModel} from '@mui/x-data-grid';
import {GridRenderCellParams} from '@mui/x-data-grid';

import DetailsIcon from '@mui/icons-material/EditOutlined';

import {Stack} from '@mui/material';

import TableActionButton from '../Buttons/TableActionButton';
import {PageDataTableAction} from '../PageDataTable';

interface DataTableActionCellProps<RT extends GridValidRowModel> {
    cell: GridRenderCellParams<RT>;
    col: GridColDef<RT>;
    actions: PageDataTableAction<RT>[];
}

export function DataTableActionsCell<RT extends GridValidRowModel>(props: DataTableActionCellProps<RT>) {
    if (props.actions.length === 0) return <></>;

    if (props.actions.length === 1) {
        return <DataTableActionButton cell={props.cell} action={props.actions[0]} />;
    }

    return (
        <Stack direction='row' alignItems='center' justifyContent='center' spacing={1}>
            {props.actions.map((action, index) => (
                <DataTableActionButton key={index} cell={props.cell} action={action} />
            ))}
        </Stack>
    );
}

interface ActionButtonRenderProps<RT extends GridValidRowModel> {
    cell: GridRenderCellParams<RT>;
    action: PageDataTableAction<RT>;
}

export function DataTableActionButton<RT extends GridValidRowModel>(props: ActionButtonRenderProps<RT>) {
    const action = props.action;
    const row = props.cell.row as GridRowModel<RT>;


    if (action.onAction) {
      
        return <TableActionButton type={props.action.type} icon={action.icon} onClick={() => action.onAction!(row)}/>;
    }

    if (action.makeHref) {
        let href = action.makeHref(row);
        let target = action.makeTarget ? action.makeTarget(row) : undefined;
        return <TableActionButton type={props.action.type} icon={action.icon} target={target} href={href}/>;
    }

    return <p>Invalid Action</p>;

    
}
