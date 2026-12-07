export const newMapArr = (mapPlot) => {
    const newArrMap = mapPlot?.map((data) => {
        const newArr = data?.map_geo_points?.map((lonLat) => {
            return {
                latitude: parseFloat(lonLat?.latitude),
                longitude: parseFloat(lonLat?.longitude)
            };
        });
        return {
            talhaoCenterGeo: data?.map_centro_id,
            talhao: data?.talhao__id_talhao,
            farmCenterGeo: data?.talhao__fazenda__map_centro_id,
            farmName: data?.talhao__fazenda__nome,
            coords: newArr,
            ciclo: data?.ciclo__ciclo,
            area: Number(data?.area_colheita ?? 0),
        };
    });

    return newArrMap

} 

// Shared matching for FarmBox and internal application map/export flows.
export const normalizeFarmBoxName = (value)=>String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ").replace(/^(?:projeto|fazenda)\s+/,"").trim();
export const normalizeFarmBoxTalhao = (value)=>String(value??"").trim().replace(/\s+/g,"").toLowerCase();
export const filterFarmBoxMapRows = (rows,card,{onlyParcels=false,selectedParcelas=[]}={})=>{
    const source=card?.isConsolidated&&Array.isArray(card?.aps)&&card.aps.length?card.aps:[card];
    const selected=new Set((Array.isArray(selectedParcelas)?selectedParcelas:[]).map(p=>normalizeFarmBoxTalhao(p?.parcela)).filter(Boolean));
    return (Array.isArray(rows)?rows:[]).filter(row=>source.some(app=>{
        const farmName=normalizeFarmBoxName(app?.farmName??card?.farmName);
        const rowName=normalizeFarmBoxName(row?.talhao__fazenda__nome);
        const farmId=String(app?.farmId??card?.farmId??"").trim();
        const rowId=String(row?.projeto_id_operacional??row?.talhao__fazenda__id_farmbox??"").trim();
        if(!farmName||farmName!==rowName||(farmId&&rowId&&farmId!==rowId))return false;
        const safra=String(app?.safra??card?.safra??"").trim();
        const ciclo=String(app?.ciclo??card?.ciclo??"").trim();
        if(!safra||!ciclo||safra!==String(row?.safra__safra??"").trim()||ciclo!==String(row?.ciclo__ciclo??"").trim())return false;
        if(!onlyParcels)return true;
        const talhao=normalizeFarmBoxTalhao(row?.talhao__id_talhao);
        return Boolean(talhao)&&(!selected.size||selected.has(talhao))&&(Array.isArray(app?.parcelas)?app.parcelas:[]).some(p=>normalizeFarmBoxTalhao(p?.parcela)===talhao);
    }));
};
