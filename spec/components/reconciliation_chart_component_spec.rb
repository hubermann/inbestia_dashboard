# frozen_string_literal: true

require 'spec_helper'

RSpec.describe ReconciliationChartComponent do
  let(:component) { described_class.new(title: 'Test Title', value: 100) }

  describe '#initialize' do
    it 'sets the title and value' do
      expect(component.title).to eq('Test Title')
      expect(component.value).to eq(100)
    end
  end

  describe '#formatted_value' do
    it 'formats numeric values' do
      expect(component.formatted_value).to eq('100')
    end
  end

  describe '#trend_color' do
    context 'with positive trend' do
      let(:component) { described_class.new(title: 'Test', value: 100, trend: '+5%') }
      
      it 'returns green color' do
        expect(component.trend_color).to eq('#52c41a')
      end
    end
  end
end
