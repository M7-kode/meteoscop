# NASA POWER pour chaque aéroport, 2010-2025, une année à la fois
while read id la lo; do mkdir -p ap/$id; for y in $(seq 2010 2025); do [ -s ap/$id/$y.json ] || echo "$id $la $lo $y"; done; done <<'L' | xargs -P4 -L1 sh -c 'curl -s -m 90 --compressed -o ap/$0/$3.json "https://power.larc.nasa.gov/api/temporal/hourly/point?parameters=T2M,RH2M,WS10M,PRECTOTCORR,ALLSKY_SFC_SW_DWN&community=AG&longitude=$2&latitude=$1&start=$3"0101"&end=$3"1231"&format=JSON&time-standard=UTC"'
DBBB 6.4 2.4
DXXX 6.2 1.3
DNMM 6.6 3.3
DGAA 5.6 -0.2
DIAP 5.3 -3.9
DRRN 13.5 2.2
DFFD 12.4 -1.5
GOOY 14.7 -17.5
LFPG 49.0 2.5
L
grep -c . /dev/null; for d in ap/*; do echo $d $(ls $d | wc -l) $(grep -L parameter $d/*.json | wc -l); done
