import { ResponsiveLine } from '@nivo/line';
import { formatCurrency } from '../../utils/formatCurrency';
import { sampleLineData } from './sampleData';

const LineChart = ({ payload, isAmountHidden }) => {
  const _payload = payload ?? sampleLineData;
  return (
    <ResponsiveLine
      data={_payload}
      margin={{ top: 50, right: 30, bottom: 50, left: 60 }}
      xScale={{ type: 'point' }}
      yScale={{
        type: 'linear',
        min: 0,
        max: 'auto',
        stacked: false,
        reverse: false,
      }}
      yFormat={formatCurrency}
      colors={(d) => d.color}
      axisTop={null}
      axisRight={null}
      // axisBottom={{
      //   orient: 'bottom',
      //   tickSize: 5,
      //   tickPadding: 5,
      //   tickRotation: 0,
      //   legend: 'transportation',
      //   legendOffset: 36,
      //   legendPosition: 'middle',
      // }}
      // axisLeft={{
      //   orient: 'left',
      //   tickSize: 5,
      //   tickPadding: 5,
      //   tickRotation: 0,
      //   legend: 'count',
      //   legendOffset: -40,
      //   legendPosition: 'middle',
      // }}
      axisLeft={
        isAmountHidden
          ? null
          : {
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
              legendPosition: 'middle',
              legendOffset: -55,
            }
      }
      enablePoints={false}
      // enableGridX={false}
      // enableGridY={false}
      pointSize={10}
      pointColor={{ theme: 'background' }}
      pointBorderWidth={2}
      pointBorderColor={{ from: 'serieColor' }}
      pointLabelYOffset={-12}
      enableArea={true}
      useMesh={true}
      tooltip={({ point }) => (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'white',
            padding: '9px 12px',
            border: '1px solid #ccc',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ width: 12, height: 12, background: point.serieColor }} />
          <span>{point.data.xFormatted}</span>
          {!isAmountHidden && <strong>{point.data.yFormatted}</strong>}
        </div>
      )}
      legends={[
        {
          dataFrom: 'keys',
          anchor: 'top',
          direction: 'row',
          justify: false,
          translateX: 0,
          translateY: -40,
          itemsSpacing: 2,
          itemWidth: 100,
          itemHeight: 20,
          itemDirection: 'left-to-right',
          itemOpacity: 0.85,
          symbolSize: 20,
          effects: [
            {
              on: 'hover',
              style: {
                itemOpacity: 1,
              },
            },
          ],
        },
      ]}
    />
  );
};

export default LineChart;
