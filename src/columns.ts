/*
 *  Power BI Visualizations
 *
 *  Copyright (c) Microsoft Corporation
 *  All rights reserved.
 *  MIT License
 *
 *  Permission is hereby granted, free of charge, to any person obtaining a copy
 *  of this software and associated documentation files (the ""Software""), to deal
 *  in the Software without restriction, including without limitation the rights
 *  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 *  copies of the Software, and to permit persons to whom the Software is
 *  furnished to do so, subject to the following conditions:
 *
 *  The above copyright notice and this permission notice shall be included in
 *  all copies or substantial portions of the Software.
 *
 *  THE SOFTWARE IS PROVIDED *AS IS*, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 *  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 *  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 *  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 *  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 *  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 *  THE SOFTWARE.
 */

import powerbi from "powerbi-visuals-api";
import mapValues from "lodash.mapvalues";
import isEmpty from "lodash.isempty";

import DataView = powerbi.DataView;
import DataViewMetadataColumn = powerbi.DataViewMetadataColumn;
import DataViewCategorical = powerbi.DataViewCategorical;
import DataViewCategoryColumn = powerbi.DataViewCategoryColumn;
import DataViewValueColumn = powerbi.DataViewValueColumn;
import DataViewValueColumns = powerbi.DataViewValueColumns;

export class ForceGraphColumns<T> {
    public static getMetadataColumns(dataView: DataView): ForceGraphColumns<DataViewMetadataColumn> {
        const columns: DataViewMetadataColumn[] = dataView && dataView.metadata && dataView.metadata.columns;

        return columns && mapValues(
            new ForceGraphColumns<DataViewMetadataColumn>(),
            (n, i) => columns.filter(x => x.roles && x.roles[i])[0]);
    }

    // After "Expand all down one level" the host sends one category column per hierarchy level for the role.
    public static getCategoryColumnsByRole(dataView: DataView, roleName: string): DataViewCategoryColumn[] {
        const categories: DataViewCategoryColumn[] = dataView?.categorical?.categories || [];

        return categories.filter(x => x.source?.roles?.[roleName]);
    }

    public static getCategoricalColumns(dataView: DataView) {
        const categorical: DataViewCategorical = dataView && dataView.categorical;
        const categories: DataViewCategoryColumn[] = categorical && categorical.categories || [];
        const values: DataViewValueColumns = categorical && categorical.values || <DataViewValueColumns>[];

        return categorical && mapValues(
            new this<DataViewCategoryColumn & DataViewValueColumn[] & DataViewValueColumns>(),
            (n, i) => {
                let result: any = categories.filter(x => x.source.roles && x.source.roles[i])[0];

                if (!result) {
                    result = values.source && values.source.roles && values.source.roles[i] && values;
                }

                if (!result) {
                    result = values.filter(x => x.source.roles && x.source.roles[i]);
                    if (isEmpty(result)) {
                        result = undefined;
                    }
                }

                return result;
            });
    }

    public Source: T = null;
    public Target: T = null;
    public Weight: T = null;
    public LinkType: T = null;
    public SourceType: T = null;
    public TargetType: T = null;
}
