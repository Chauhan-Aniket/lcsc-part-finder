import { NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import { queryFilteredData } from '@/lib/query_functions';
import path from 'path';

const dbPath = path.join(process.cwd(), 'stock.db');

export async function POST(request) {
    try {
        const body = await request.json();
        const {
            where = {},
            sorting = null,
            priceQty = 100,
            limit = 25,
            page = 1
        } = body;

        const con = new Database(dbPath, { readonly: true });

        const result = queryFilteredData(
            con,
            'stock',
            { where, sorting, priceQty, limit, page }
        );

        con.close();

        return NextResponse.json({ success: true, data: result });
    } catch (error) {
        console.error("Search Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
