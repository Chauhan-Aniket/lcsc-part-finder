import { NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import { queryFilteredData } from '@/lib/query_functions';
import path from 'path';

const dbPath = path.join(process.cwd(), 'stock.db');

export async function GET(request, { params }) {
    try {
        const { partNumber } = await params;
        const con = new Database(dbPath, { readonly: true });
        
        const result = queryFilteredData(
            con,
            'stock',
            {
                where: { "LCSC Part": partNumber },
                limit: 1
            }
        );

        con.close();

        if (result.total > 0) {
            return NextResponse.json({ success: true, data: result.data[0] });
        } else {
            return NextResponse.json({ success: false, error: "Part not found" }, { status: 404 });
        }
    } catch (error) {
        console.error("Part Lookup Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
